from django.db import models
from django.conf import settings

class Category(models.Model):
    title = models.CharField(max_length=150, db_index=True, verbose_name='Категория')

    class Meta:
        verbose_name = 'Категория'
        verbose_name_plural = 'Категории'
        ordering = ['title']

    def __str__(self):
        return self.title

class Item(models.Model):
    title = models.CharField(max_length=200, verbose_name='Название лота')
    description = models.TextField(verbose_name='Описание')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Цена')
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата публикации')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')
    
    photo = models.ImageField(upload_to='items/%Y/%m/%d', verbose_name='Фото', blank=True)
    is_published = models.BooleanField(default=True, verbose_name='В продаже')
    
    category = models.ForeignKey(Category, on_delete=models.PROTECT, verbose_name='Категория')
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='items', 
        verbose_name='Продавец'
    )

    class Meta:
        verbose_name = 'Лот'
        verbose_name_plural = 'Лоты'
        ordering = ['-created_at']

    def __str__(self):
        return self.title

class Message(models.Model):
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='sent_messages',
        verbose_name='Отправитель'
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='received_messages',
        verbose_name='Получатель'
    )
    text = models.TextField(verbose_name='Текст сообщения')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Время отправки')

    class Meta:
        verbose_name = 'Сообщение'
        verbose_name_plural = 'Сообщения'
        ordering = ['created_at']

    def __str__(self):
        return f'От {self.sender} к {self.receiver}: {self.text[:20]}'

class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='favorites',
        verbose_name='Пользователь'
    )
    item = models.ForeignKey(
        'Item', 
        on_delete=models.CASCADE, 
        related_name='favorited_by',
        verbose_name='Лот'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Избранное'
        verbose_name_plural = 'Избранное'
        # Один пользователь может добавить конкретный лот в избранное только один раз
        unique_together = ('user', 'item')

    def __str__(self):
        return f"{self.user.username} -> {self.item.title}"