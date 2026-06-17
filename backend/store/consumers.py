import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import Message

User = get_user_model()

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Получаем ID собеседника из URL
        self.other_user_id = self.scope['url_route']['kwargs']['user_id']
        self.current_user = self.scope['user']

        # Создаем уникальное имя комнаты для двух пользователей (сортируем ID, чтобы имя было одинаковым для обоих)
        if self.current_user.is_authenticated:
            user_ids = sorted([self.current_user.id, int(self.other_user_id)])
            self.room_group_name = f'chat_{user_ids[0]}_{user_ids[1]}'

            await self.channel_layer.group_add(
                self.room_group_name,
                self.channel_name
            )
            await self.accept()
        else:
            await self.close()

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    async def receive(self, text_data):
        data = json.loads(text_data)
        message_text = data['message']

        # Сохраняем сообщение в БД
        saved_message = await self.save_message(self.current_user.id, self.other_user_id, message_text)

        # Отправляем сообщение в группу (обоим участникам)
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': saved_message
            }
        )

    async def chat_message(self, event):
        # Отправляем сообщение обратно клиенту (в браузер)
        await self.send(text_data=json.dumps({
            'message': event['message']
        }))

    @database_sync_to_async
    def save_message(self, sender_id, receiver_id, text):
        sender = User.objects.get(id=sender_id)
        receiver = User.objects.get(id=receiver_id)
        msg = Message.objects.create(sender=sender, receiver=receiver, text=text)
        return {
            'id': msg.id,
            'sender_id': msg.sender.id,
            'text': msg.text,
            'created_at': msg.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }