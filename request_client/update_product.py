import requests


def update_product(product_id):
    # 1. Define the endpoint with the product ID
    url = f"http://localhost:3000/api/products/{product_id}"

    # 2. Data to update (Optional fields based on your Zod .partial() schema)
    # You don't need to send all fields, only the ones you want to change.
    payload = {
        "name": "Updated Pizza Name",
        "price": "1000",
        "description": "This description has been updated via Python.",
    }

    # 3. Optional File Upload
    # If you don't want to change the image, set 'files' to None or omit it.
    try:
        # Open the new image file in binary mode
        with open("request_client\\new_pizza_photo.jpg", "rb") as img:
            files = {"product_image": ("new_pizza_photo.jpg", img, "image/jpeg")}

            # 4. Send the PUT request
            # 'data' sends the text fields, 'files' sends the image
            response = requests.put(url, data=payload, files=files)

            # 5. Handle Response
            if response.status_code == 200 or response.status_code == 201:
                print("Update Successful!")
                print("Server Response:", response.json())
            elif response.status_code == 400:
                print("Validation Error (Zod):", response.json())
            elif response.status_code == 404:
                print("Error: Product ID not found.")
            else:
                print(f"Failed with status {response.status_code}: {response.text}")

    except FileNotFoundError:
        print("Image file not found. Sending update without image...")
        # Send update without the 'files' parameter if file is missing
        response = requests.put(url, data=payload)
        print(response.json())


if __name__ == "__main__":
    # Replace with a real MongoDB ID from your database
    target_id = "6953fdff80894734ad4c7228"
    update_product(target_id)
