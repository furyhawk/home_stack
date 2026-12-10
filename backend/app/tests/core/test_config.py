from sqlalchemy.engine import make_url

from app.core.config import Settings


def test_sqlalchemy_uri_encodes_special_characters_in_credentials() -> None:
    password = "p@ss/word:with$special%chars"

    settings = Settings(
        PROJECT_NAME="test",
        POSTGRES_SERVER="db",
        POSTGRES_USER="postgres",
        POSTGRES_PASSWORD=password,
        POSTGRES_DB="app",
        FIRST_SUPERUSER="admin@example.com",
        FIRST_SUPERUSER_PASSWORD="test-password",
    )

    assert make_url(str(settings.SQLALCHEMY_DATABASE_URI)).password == password
