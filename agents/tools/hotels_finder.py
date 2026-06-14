import os
from typing import Optional

import serpapi
from pydantic import BaseModel, Field
from langchain_core.tools import tool


class HotelsInput(BaseModel):
    q: str = Field(description='Location of the hotel. E.g., Paris, Tokyo, New York')
    check_in_date: str = Field(description='Check-in date. The format is YYYY-MM-DD. e.g. 2024-06-22')
    check_out_date: str = Field(description='Check-out date. The format is YYYY-MM-DD. e.g. 2024-06-28')
    sort_by: Optional[str] = Field("8", description='Sort order. 8=highest rating (default), 3=lowest price, 13=most reviewed')
    adults: Optional[int] = Field(1, description='Number of adults. Default to 1.')
    children: Optional[int] = Field(0, description='Number of children. Default to 0.')
    rooms: Optional[int] = Field(1, description='Number of rooms. Default to 1.')
    hotel_class: Optional[str] = Field(None, description='Hotel star classes to include, comma-separated. E.g., "2,3,4" for 2-4 star hotels. Use "2,3" for budget, "4,5" for luxury. Pass ALL desired classes in ONE call.')


@tool(args_schema=HotelsInput)
def hotels_finder(
    q: str,
    check_in_date: str,
    check_out_date: str,
    sort_by: str = "8",
    adults: int = 1,
    children: int = 0,
    rooms: int = 1,
    hotel_class: str = None
):
    '''
    Find hotels using the Google Hotels engine. Returns top 3 results.
    IMPORTANT: Pass all desired star classes in a single comma-separated string (e.g., "2,3,4"), do NOT make separate calls per class.

    Returns:
        dict: Hotel search results.
    '''

    params = {
        'api_key': os.environ.get('SERPAPI_API_KEY'),
        'engine': 'google_hotels',
        'hl': 'en',
        'gl': 'us',
        'q': q,
        'check_in_date': check_in_date,
        'check_out_date': check_out_date,
        'currency': 'USD',
        'adults': adults,
        'rooms': rooms,
        'sort_by': sort_by,
    }

    if children and children > 0:
        params['children'] = children
    if hotel_class:
        params['hotel_class'] = hotel_class

    try:
        search = serpapi.search(params, timeout=20)
        results = search.data.get('properties', [])[:3]
        if not results:
            # Retry without hotel_class filter if no results
            if hotel_class:
                params.pop('hotel_class', None)
                search = serpapi.search(params, timeout=20)
                results = search.data.get('properties', [])[:3]
            if not results:
                return f"No hotels found in {q}."
    except Exception as e:
        # If hotel_class caused the error, retry without it
        if hotel_class:
            try:
                params.pop('hotel_class', None)
                search = serpapi.search(params, timeout=20)
                results = search.data.get('properties', [])[:3]
                if not results:
                    return f"No hotels found in {q}."
                return results
            except Exception:
                pass
        return f"Error finding hotels in {q}: {str(e)}"

    return results
