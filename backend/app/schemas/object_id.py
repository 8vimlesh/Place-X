from typing import Annotated
from bson import ObjectId
from pydantic import BeforeValidator

# A custom type for handling MongoDB ObjectIds in Pydantic v2 models
PyObjectId = Annotated[str, BeforeValidator(str)]
