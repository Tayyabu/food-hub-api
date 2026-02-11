import requests


def login():
    res = requests.post(
        "http://localhost:3000/api/login",
        json={
            "email": "test23@test.com",
            "password": "password123@B",
        },
    )

    print("token:", res.json())


login()
