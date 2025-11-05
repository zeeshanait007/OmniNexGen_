import json
import os
from abc import ABC
from backend.database.base import BaseDB  # Import BaseDB from base.py

class JSONDatabase(BaseDB):
    """
    A generic JSON-based database utility for reading/writing data to JSON files.
    Inherits from BaseDB and implements CRUD operations.
    """

    def __init__(self, filename):
        """
        Initialize the JSON database with a specific file.
        Args:
            filename (str): Name of the JSON file (e.g., 'appointments.json')
        """
        # Construct the full file path relative to the backend/data directory
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # backend/
        data_dir = os.path.join(base_dir, "data")
        super().__init__(os.path.join(data_dir, filename))

    def get(self, id):
        """
        Retrieve a specific record by ID.
        Args:
            id (str): The ID of the record to fetch.
        Returns:
            dict: The record data, or None if not found.
        """
        data = self._read_data()
        return data.get(str(id))  # Convert ID to string to match JSON keys

    def get_all(self):
        """
        Retrieve all records from the JSON file.
        Returns:
            dict: All data from the file.
        """
        return self._read_data()

    def create(self, id, data):
        """
        Create a new record in the JSON file.
        Args:
            id (str): The ID for the new record.
            data (dict): The data to store.
        Returns:
            str: The ID of the created record.
        """
        db_data = self._read_data()
        db_data[str(id)] = data  # Ensure ID is a string
        self._write_data(db_data)
        return str(id)

    def update(self, id, data):
        """
        Update an existing record.
        Args:
            id (str): The ID of the record to update.
            data (dict): The updated data.
        Returns:
            bool: True if updated, False if ID not found.
        """
        db_data = self._read_data()
        if str(id) in db_data:
            db_data[str(id)] = data
            self._write_data(db_data)
            return True
        return False

    def delete(self, id):
        """
        Delete a record by ID.
        Args:
            id (str): The ID of the record to delete.
        Returns:
            bool: True if deleted, False if ID not found.
        """
        db_data = self._read_data()
        if str(id) in db_data:
            del db_data[str(id)]
            self._write_data(db_data)
            return True
        return False

# Example usage (for testing purposes, can be removed)
if __name__ == "__main__":
    db = JSONDatabase("test.json")
    print(db.get_all())  # Should print empty dict {} if file doesn’t exist yet