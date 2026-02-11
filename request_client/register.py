import requests


def register():
    res = requests.post(
        "http://localhost:3000/api/register",
        json={
            "username": "Javed",
            "email": "javed@gmail.com",
            "password": "pAssword123%",
        },
    )
    print(res.json())


register()
