from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # Подключение к чату с конкретным пользователем по его ID
    re_path(r'ws/chat/(?P<user_id>\w+)/$', consumers.ChatConsumer.as_asgi()),
]