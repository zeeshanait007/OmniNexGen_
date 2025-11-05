from abc import ABC, abstractmethod
import json
import os

class BaseDB(ABC):
    def __init__(self, file_path):
        self.file_path = file_path
        self._ensure_file_exists()

    def _ensure_file_exists(self):
        # Create file with an empty dict if it doesn't exist or is empty/invalid
        if not os.path.exists(self.file_path) or os.path.getsize(self.file_path) == 0:
            with open(self.file_path, 'w') as f:
                json.dump({}, f)

    def _read_data(self):
        try:
            with open(self.file_path, 'r') as f:
                content = f.read().strip()
                if not content:  # Handle empty file
                    return {}
                return json.loads(content)
        except json.JSONDecodeError:
            # If file is corrupt, reset to empty dict and return it
            with open(self.file_path, 'w') as f:
                json.dump({}, f)
            return {}

    def _write_data(self, data):
        with open(self.file_path, 'w') as f:
            json.dump(data, f, indent=2)

    @abstractmethod
    def get(self, id):
        pass

    @abstractmethod
    def get_all(self):
        pass

    @abstractmethod
    def create(self, data):
        pass

    @abstractmethod
    def update(self, id, data):
        pass

    @abstractmethod
    def delete(self, id):
        pass