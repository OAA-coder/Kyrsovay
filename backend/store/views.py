from rest_framework import viewsets, permissions, filters
from .models import Category, Item
from .serializers import (
    CategorySerializer, 
    ItemListSerializer, 
    ItemDetailSerializer, 
    ItemCreateUpdateSerializer
)
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.contrib.auth import get_user_model
from .models import Message
from django.shortcuts import get_object_or_404
from .models import Favorite

# Кастомное разрешение: изменять лот может только его продавец
class IsSellerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.seller == request.user

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]

class ItemViewSet(viewsets.ModelViewSet):
    # Базовый запрос: только опубликованные лоты, от новых к старым
    queryset = Item.objects.filter(is_published=True).order_by('-created_at')
    serializer_class = ItemListSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        # Берем базовый запрос
        queryset = super().get_queryset()
        
        # Получаем параметры из URL
        search_query = self.request.query_params.get('search', None)
        category_id = self.request.query_params.get('category', None)

        # Если есть параметр поиска, фильтруем по названию (icontains - без учета регистра)
        if search_query:
            queryset = queryset.filter(title__icontains=search_query)
            
        # Если есть параметр категории, фильтруем по ID категории
        if category_id:
            queryset = queryset.filter(category_id=category_id)
            
        return queryset

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ItemDetailSerializer
        return ItemListSerializer
        
    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)

User = get_user_model()

# 1. Получение истории конкретного чата
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_chat_history(request, user_id):
    messages = Message.objects.filter(
        Q(sender=request.user, receiver_id=user_id) |
        Q(sender_id=user_id, receiver=request.user)
    ).order_by('created_at')
    
    data = [{
        'id': msg.id,
        'sender_id': msg.sender_id,
        'text': msg.text,
        'created_at': msg.created_at.strftime('%H:%M')
    } for msg in messages]
    
    return Response(data)

# 2. Получение списка всех собеседников (для страницы "Чаты")
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_my_chats(request):
    # Ищем всех, кому мы писали, и кто писал нам
    sent_to = Message.objects.filter(sender=request.user).values_list('receiver_id', flat=True)
    received_from = Message.objects.filter(receiver=request.user).values_list('sender_id', flat=True)
    
    # Объединяем ID в уникальное множество
    user_ids = set(list(sent_to) + list(received_from))
    
    users = User.objects.filter(id__in=user_ids)
    data = [{'id': u.id, 'username': u.username} for u in users]
    
    return Response(data)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_my_items(request):
    # Получаем все лоты текущего пользователя (даже если они сняты с публикации)
    items = Item.objects.filter(seller=request.user).order_by('-created_at')
    serializer = ItemListSerializer(items, many=True)
    return Response(serializer.data)



# 1. Получить список избранных лотов пользователя
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_favorites(request):
    # Находим все записи Favorite для текущего пользователя и достаем из них сами лоты
    favorite_records = Favorite.objects.filter(user=request.user).select_related('item')
    items = [record.item for record in favorite_records]
    
    # Используем уже готовый сериализатор списка лотов
    serializer = ItemListSerializer(items, many=True)
    return Response(serializer.data)

# 2. Добавить/Удалить из избранного (Тогл)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_favorite(request, item_id):
    item = get_object_or_404(Item, id=item_id)
    
    # Ищем, есть ли уже такой лот в избранном у этого пользователя
    favorite, created = Favorite.objects.get_or_create(user=request.user, item=item)
    
    if not created:
        favorite.delete()
        return Response({'status': 'removed', 'message': 'Лот удален из избранного'})
    
    return Response({'status': 'added', 'message': 'Лот добавлен в избранное'})