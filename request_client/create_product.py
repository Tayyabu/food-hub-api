import requests
import os


def create_product():
    url = "http://localhost:3000/api/products"  # Replace with your actual endpoint

    # 1. Prepare text data (matches zod schema keys)
    # Use strings for all fields as Multer parses form-data as strings by default
    product_data = {
        "name": "Chicken Feast",
        "category": "6951dfa2d4278bee3faf7180",
        "subCategory": "Classic Pizzas",
        "description": "Doubleese.",
        "price": "300",  # z.coerce.number() will handle the string conversion
    }

    # 2. Prepare the image file
    # Ensure the key 'image' matches your upload.single('image') middleware
    try:

        with open("request_client\\pizza_photo.jpg", "rb") as image_file:
            files = {"product_image": ("pizza_photo.jpg", image_file, "image/jpeg")}

            # 3. Send the request
            # Do NOT manually set Content-Type; requests does this for multipart
            response = requests.post(url, data=product_data, files=files)

            # 4. Handle the response
            if response.status_code == 201:
                print("Success:", response.json().get("message"))
            elif response.status_code == 400:
                print("Validation Error:", response.json().get("error"))
            elif response.status_code == 409:
                print("Conflict:", response.json().get("error"))
            else:
                print(f"Error {response.status_code}:", response.text)

    except FileNotFoundError:
        print("Error: Image file not found locally.")
    except requests.exceptions.RequestException as e:
        print(f"Connection Error: {e}")


if __name__ == "__main__":
    create_product()
