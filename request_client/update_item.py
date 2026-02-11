import requests


def add_to_order(id: str, access_token: str):
    url = f"http://localhost:3000/api/items/increment?productId={id}"
    res = requests.post(url, headers={"authorization": f"Bearer {access_token}"})
    print(res.json())


def decrement_item(id: str, access_token: str):
    url = f"http://localhost:3000/api/items/decrement?productId={id}"
    res = requests.post(url, headers={"authorization": f"Bearer {access_token}"})
    print(res.json())


def remove_item(id: str, access_token: str):
    url = f"http://localhost:3000/api/items/remove?productId={id}"
    res = requests.delete(url, headers={"authorization": f"Bearer {access_token}"})
    print(res.json())


add_to_order(
    id="6954503ede3bfe85cf9d1919",
    access_token="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NTZlZGMwZDBlMWFkZDIzNDAzZjA0YyIsImVtYWlsIjoiamF2ZWRAZ21haWwuY29tIiwicm9sZSI6WyJVc2VyIl0sImlhdCI6MTc2NzMwNDY3OCwiZXhwIjoxNzY3MzA4Mjc4fQ.cMmuF_IO1TkMRKRbt2NqZ2y7u4Tly-Kc4N8_QiBUfeU",
)
