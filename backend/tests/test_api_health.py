def test_health_endpoint_returns_healthy_status(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "service": "labcontrol-api",
    }


def test_root_endpoint_returns_application_information(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["application"] == "LabControl"
    assert response.json()["environment"] == "development"
