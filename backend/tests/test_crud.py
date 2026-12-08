DEPOT = {"name": "Ikeja Hub", "address": "Allen Avenue", "lat": 6.6018, "lng": 3.3515}


def make_depot(client) -> int:
    response = client.post("/api/depots", json=DEPOT)
    assert response.status_code == 201
    return response.json()["id"]


def order_payload(depot_id: int, **overrides) -> dict:
    payload = {
        "customer_name": "Adaeze Okafor",
        "address": "Yaba",
        "lat": 6.5095,
        "lng": 3.3711,
        "weight_kg": 3,
        "window_start": "2026-12-08T09:00:00",
        "window_end": "2026-12-08T11:00:00",
        "depot_id": depot_id,
    }
    payload.update(overrides)
    return payload


def vehicle_payload(depot_id: int, **overrides) -> dict:
    payload = {
        "name": "Bike 1",
        "plate": "LSR-101-AA",
        "type": "bike",
        "capacity_kg": 25,
        "fuel_l_per_100km": 2.5,
        "avg_speed_kmh": 28,
        "depot_id": depot_id,
    }
    payload.update(overrides)
    return payload


def test_depot_create_and_list(client):
    depot_id = make_depot(client)
    listed = client.get("/api/depots").json()
    assert [d["id"] for d in listed] == [depot_id]


def test_order_gets_generated_reference(client):
    depot_id = make_depot(client)
    response = client.post("/api/orders", json=order_payload(depot_id))
    assert response.status_code == 201
    body = response.json()
    assert body["reference"] == f"ORD-{body['id']:04d}"
    assert body["status"] == "pending"


def test_order_rejects_window_that_ends_before_it_starts(client):
    depot_id = make_depot(client)
    bad = order_payload(depot_id, window_start="2026-12-08T12:00:00", window_end="2026-12-08T10:00:00")
    assert client.post("/api/orders", json=bad).status_code == 422


def test_order_rejects_unknown_depot(client):
    assert client.post("/api/orders", json=order_payload(999)).status_code == 422


def test_order_rejects_bad_coordinates(client):
    depot_id = make_depot(client)
    assert client.post("/api/orders", json=order_payload(depot_id, lat=123)).status_code == 422


def test_order_status_update_and_filter(client):
    depot_id = make_depot(client)
    order_id = client.post("/api/orders", json=order_payload(depot_id)).json()["id"]
    client.post("/api/orders", json=order_payload(depot_id, customer_name="Other"))

    patched = client.patch(f"/api/orders/{order_id}", json={"status": "delivered"})
    assert patched.status_code == 200
    assert patched.json()["status"] == "delivered"

    delivered = client.get("/api/orders", params={"status": "delivered"}).json()
    assert [o["id"] for o in delivered] == [order_id]


def test_order_patch_cannot_break_the_window(client):
    depot_id = make_depot(client)
    order_id = client.post("/api/orders", json=order_payload(depot_id)).json()["id"]
    response = client.patch(f"/api/orders/{order_id}", json={"window_end": "2026-12-08T08:00:00"})
    assert response.status_code == 422


def test_vehicle_duplicate_plate_is_rejected(client):
    depot_id = make_depot(client)
    assert client.post("/api/vehicles", json=vehicle_payload(depot_id)).status_code == 201
    second = client.post("/api/vehicles", json=vehicle_payload(depot_id, name="Bike 2"))
    assert second.status_code == 409


def test_depot_with_vehicles_cannot_be_deleted(client):
    depot_id = make_depot(client)
    client.post("/api/vehicles", json=vehicle_payload(depot_id))
    assert client.delete(f"/api/depots/{depot_id}").status_code == 409


def test_delete_order(client):
    depot_id = make_depot(client)
    order_id = client.post("/api/orders", json=order_payload(depot_id)).json()["id"]
    assert client.delete(f"/api/orders/{order_id}").status_code == 204
    assert client.get(f"/api/orders/{order_id}").status_code == 404


def test_summary_counts(client):
    depot_id = make_depot(client)
    client.post("/api/vehicles", json=vehicle_payload(depot_id))
    client.post("/api/orders", json=order_payload(depot_id))
    body = client.get("/api/summary").json()
    assert body["orders"]["pending"] == 1
    assert body["vehicles_by_type"]["bike"] == 1
    assert body["depots"] == 1
