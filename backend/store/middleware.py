import jwt
from django.conf import settings
from django.contrib.auth.models import AnonymousUser
from channels.db import database_sync_to_async
from channels.middleware import BaseMiddleware
from django.contrib.auth import get_user_model
from urllib.parse import parse_qs

User = get_user_model()

@database_sync_to_async
def get_user(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return AnonymousUser()

class JwtAuthMiddleware(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        # Получаем параметры из URL (то, что идет после ?)
        query_string = scope.get("query_string", b"").decode()
        query_params = parse_qs(query_string)
        token = query_params.get("token")

        if token:
            try:
                # Расшифровываем JWT токен
                decoded_data = jwt.decode(token[0], settings.SECRET_KEY, algorithms=["HS256"])
                # Ищем пользователя в БД по ID из токена
                scope["user"] = await get_user(decoded_data.get("user_id"))
            except (jwt.ExpiredSignatureError, jwt.InvalidTokenError, jwt.DecodeError):
                scope["user"] = AnonymousUser()
        else:
            scope["user"] = AnonymousUser()

        return await super().__call__(scope, receive, send)