"""End-to-end HTTP tests against the FastAPI application (health + GraphQL)."""


async def test_health(api):
    response = await api.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


async def test_cors_preflight_web_origin(api):
    """The web client (Expo dev server on :8081) must be able to call the API:
    the preflight for a cross-origin POST must return the CORS headers so the
    browser doesn't block GraphQL/chat requests."""
    response = await api.options(
        "/graphql",
        headers={
            "Origin": "http://localhost:8081",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:8081"
    assert "POST" in response.headers.get("access-control-allow-methods", "")


async def test_cors_header_on_actual_request(api):
    response = await api.get(
        "/health",
        headers={"Origin": "http://localhost:8081"},
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:8081"


async def test_graphql_endpoint(api):
    response = await api.post(
        "/graphql",
        json={"query": '{ node(slug: "ganesha") { title deity { domain } } }'},
    )
    assert response.status_code == 200
    body = response.json()
    assert "errors" not in body
    assert body["data"]["node"]["title"].startswith("Ganesha")
    assert body["data"]["node"]["deity"]["domain"]


async def test_graphql_missing_node(api):
    response = await api.post(
        "/graphql",
        json={"query": '{ nodes(search: "zzz-nothing-zzz") { slug } }'},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["data"]["nodes"] == []


async def test_graphql_multi_root_query_is_safe(api):
    """Sibling root fields resolve concurrently; the SerializedSession in the
    request context must keep that safe (no "concurrent operations" error)."""
    response = await api.post(
        "/graphql",
        json={
            "query": """
              { krishna: node(slug: "krishna") { title } 
                shiva: node(slug: "shiva") { title }
                deities { slug } }
            """
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert "errors" not in body
    assert body["data"]["krishna"]["title"] == "Krishna"
    assert {d["slug"] for d in body["data"]["deities"]} == {
        "durga",
        "ganesha",
        "hanuman",
        "indra",
        "kali",
        "kartikeya",
        "krishna",
        "lakshmi",
        "parvati",
        "rama",
        "saraswati",
        "shiva",
        "surya",
        "vishnu",
    }