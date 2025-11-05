from .base import BaseDB
import os
from backend.config import config

class EHRDatabase(BaseDB):
    def __init__(self):
        super().__init__(os.path.join(config.DATA_DIR, "ehr.json"))

    def get(self, id):
        data = self._read_data()
        return data.get(id)

    def get_all(self):
        return self._read_data()

    def create(self, data):
        ehr_data = self._read_data()
        ehr_id = data["patient"]["id"]
        ehr_data[ehr_id] = data
        self._write_data(ehr_data)
        return ehr_id

    def update(self, id, data):
        ehr_data = self._read_data()
        if id in ehr_data:
            ehr_data[id] = data
            self._write_data(ehr_data)
            return True
        return False

    def delete(self, id):
        ehr_data = self._read_data()
        if id in ehr_data:
            del ehr_data[id]
            self._write_data(ehr_data)
            return True
        return False