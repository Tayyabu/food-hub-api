import requests

accessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NTkyZjgzMGIyMmY1ZDBhYjkwMDBjYyIsImVtYWlsIjoidGVzdDIzQHRlc3QuY29tIiwicm9sZXMiOlsiVXNlciJdLCJpYXQiOjE3Njc2NzAwNDYsImV4cCI6MTc2NzY3MzY0Nn0.fJ3yQes2Iu6FCt1L3Qgk7PVi0xZCKqOzNA4XEvQeePo"


def get_current_user(accessToken: str):
    return requests.get(
        "http://localhost:3000/api/profile/currentUser",
        headers={"authorization": f"Bearer {accessToken}"},
    ).json()


if __name__ == "__main__":
    print(get_current_user(accessToken))
