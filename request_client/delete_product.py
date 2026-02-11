import requests


def delete_product(product_id: str):
    url = f"http://localhost:3000/api/products/{product_id}"
    response = requests.delete(url)
    return response.status_code


if __name__ == "__main__":
    status = delete_product("6953fdff80894734ad4c7228")
    print(status)
