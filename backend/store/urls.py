from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'categories', views.CategoryViewSet)
router.register(r'items', views.ItemViewSet)

urlpatterns = [
    path('favorites/', views.get_favorites, name='get-favorites'),
    path('favorites/<int:item_id>/toggle/', views.toggle_favorite, name='toggle-favorite'),
    path('my-items/', views.get_my_items, name='my-items'),
    path('chat-history/<int:user_id>/', views.get_chat_history, name='chat-history'),
    path('my-chats/', views.get_my_chats, name='my-chats'),
    
    path('', include(router.urls)),
]