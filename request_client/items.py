from pprint import pprint
import requests


def get_all_items(id: str, access_token: str):
    url = f"http://localhost:3000/api/items"
    res = requests.get(url, headers={"authorization": f"Bearer {access_token}"})
    pprint(res.json())


get_all_items(
    id="6954503ede3bfe85cf9d1919",
    access_token="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NTZmMDliMTA5MDM5Yzk0N2MzMDdjNyIsImVtYWlsIjoiamF2ZWRAZ21haWwuY29tIiwicm9sZSI6IlN0YWZmIiwiaWF0IjoxNzY3MzA1NjE5LCJleHAiOjE3NjczMDkyMTl9.UtXYbTFO8wEOxccTaQqjQxyaslZdIB_nBQMvZJrYkUM",
)
