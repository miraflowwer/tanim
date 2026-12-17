import sqlite3

from fastapi.testclient import TestClient

from backend.main import app


def test_official_history_and_local_plans(tmp_path, monkeypatch):
    monkeypatch.setenv("TANIM_DB_PATH", str(tmp_path / "local.db"))
    with TestClient(app) as client:

        def get(path):
            response = client.get("/api/" + path)
            assert response.status_code == 200
            return response.json()

        assert get("health")["status"] == "ok"
        assert len(get("crops")) == 90
        assert len(get("geographies?q=la trinidad")["places"]) == 1
        assert sum(bool(c["indicators"]) for c in get("crops")) == 11
        assert client.get("/api/plans").headers["cache-control"] == "no-store"
        for path in ("crops", "geographies", "map-geometry"):
            response = client.get("/api/" + path)
            assert response.headers["cache-control"] == "public, max-age=3600"
            assert response.headers["etag"]
        assert response.headers["content-encoding"] == "gzip"
        assert len(response.content) <= 40000
        features = response.json()["features"]
        assert {f["properties"]["geography_id"] for f in features} == {
            r["id"] for r in get("supply-map")["regions"]
        }
        for feature in features:
            geo = feature["geometry"]
            polygons = geo["coordinates"]
            if geo["type"] == "Polygon":
                polygons = [polygons]
            for polygon in polygons:
                assert all(len(r) >= 4 and r[0] == r[-1] for r in polygon)
        regions = get("supply-map")["regions"]
        ncr = next(r for r in regions if r["id"] == "region_1300000000")
        assert all(s["status"] == "no_data" for s in ncr["series"])
        q = next(q for q in get("planning-options")["quarters"] if q.startswith("Q1"))
        plan = dict(place="mun_0304903000", crop="tomato", quarter=q, area=8)
        city = client.post("/api/analysis", json={**plan, "place": "mun_1380100000"})
        assert city.is_success and city.json()["projected"] == 8
        analysis = client.post("/api/analysis", json=plan).json()
        assert analysis["current"] == 0 and analysis["projected"] == 8
        assert analysis["id"] == "province_0304900000" and "risk" not in analysis
        assert analysis["version"] == get("datasets")["version"]
        values = {
            s["kind"]: h for s in analysis["series"] for h in s["history"] if h["year"] == 2025
        }
        assert values["production"]["value"] == 19530.03
        assert values["price"]["cells"] == [49.04, 27.78, 10.86]
        assert values["price"]["value"] == 29.23
        assert client.post("/api/plans", json={**plan, "area": 0}).status_code == 422
        assert client.post("/api/analysis", json={**plan, "crop": "?"}).status_code == 422
        added = client.post("/api/plans", json=plan).json()["id"]
        assert get("cooperative/summary")["area"] == 8
        assert get("crops/tomato?geo=province_0304900000")["series"] == analysis["series"]
        ube = client.post(
            "/api/analysis",
            json=dict(place="mun_1401110000", crop="purple_yam", quarter=q, area=8),
        ).json()
        assert ube["id"] == "province_1401100000"
        assert get("crops/purple_yam")["series"] == ube["series"]
    with sqlite3.connect(tmp_path / "local.db") as db:
        db.executescript("""
        DROP TABLE observations;
        DROP TABLE dataset_versions;
        CREATE TABLE context(id);
        CREATE TABLE windows(id);
        INSERT INTO plans(place,quarter,crop,units,member)
        SELECT place,quarter,crop,units,'01' FROM plans;
        PRAGMA user_version=1;
        """)
    db.close()
    with TestClient(app) as client:
        assert list(tmp_path.glob("*.backup"))
        assert [x["id"] for x in get("plans")["plans"]] == [added]
        assert client.post("/api/analysis", json=plan).json()["projected"] == 16
        assert client.delete(f"/api/plans/{added}").is_success
        assert get("cooperative/summary")["area"] == 0
