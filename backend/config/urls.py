from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from users.views import get_profile, register_user 

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # API для каталога
    path('api/', include('store.urls')),
    
    # API для аутентификации и профиля
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/profile/', get_profile, name='profile'),
    
    # Маршрут для регистрации
    path('api/auth/register/', register_user, name='register'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)