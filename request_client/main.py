import requests

BASE_URL = "http://localhost:3000/api"

# res = requests.put(
#     "http://localhost:3000/api/categories/6951e06ed4278bee3faf7187",
#     json={"name": "pizza"},
# )
# res = requests.delete(
#     "http://localhost:3000/api/categories/6951e06ed4278bee3faf7187",
# )
res = requests.get(BASE_URL + "/categories")
print(res)
