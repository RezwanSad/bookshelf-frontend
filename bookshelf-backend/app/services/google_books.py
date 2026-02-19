import requests
import os

GOOGLE_BOOKS_BASE_URL = "https://www.googleapis.com/books/v1"


def _get_api_key():
    return os.getenv("GOOGLE_BOOKS_API_KEY")


def _parse_volume(volume):
    """Extract relevant fields from a Google Books volume object."""
    info = volume.get("volumeInfo", {})
    image_links = info.get("imageLinks", {})

    return {
        "google_volume_id": volume.get("id"),
        "title": info.get("title", "Unknown Title"),
        "author": ", ".join(info.get("authors", [])),
        "isbn": next(
            (
                identifier["identifier"]
                for identifier in info.get("industryIdentifiers", [])
                if identifier["type"] in ("ISBN_13", "ISBN_10")
            ),
            None,
        ),
        "cover_image": image_links.get("thumbnail") or image_links.get("smallThumbnail"),
        "description": info.get("description"),
        "published_date": info.get("publishedDate"),
        "page_count": info.get("pageCount"),
        "categories": info.get("categories", []),
    }


def search_books(query, max_results=20, order_by="relevance"):
    """Search Google Books by query string."""
    params = {
        "q": query,
        "maxResults": max_results,
        "orderBy": order_by,
        "printType": "books",
        "key": _get_api_key(),
    }
    response = requests.get(f"{GOOGLE_BOOKS_BASE_URL}/volumes", params=params, timeout=10)
    response.raise_for_status()
    data = response.json()

    items = data.get("items", [])
    return {
        "total_items": data.get("totalItems", 0),
        "books": [_parse_volume(item) for item in items],
    }


def get_book_by_volume_id(volume_id):
    """Fetch a single book's details from Google Books by volume ID."""
    params = {"key": _get_api_key()}
    response = requests.get(
        f"{GOOGLE_BOOKS_BASE_URL}/volumes/{volume_id}", params=params, timeout=10
    )
    response.raise_for_status()
    return _parse_volume(response.json())
