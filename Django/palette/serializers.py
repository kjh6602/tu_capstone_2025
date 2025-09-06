from rest_framework import serializers
from .models import Palette,PaletteLike

class PaletteSerializer(serializers.ModelSerializer):
    colors = serializers.ListField(
        child=serializers.CharField(max_length=7),
        write_only=True,
    )
    class Meta:
        model = Palette
        fields = ['id', 'user', 'colors', 'color1', 'color2', 'color3', 'color4','like_count','created']
        read_only_fields = ['user', 'color1', 'color2', 'color3', 'color4']

    def create(self, validated_data):
        colors = validated_data.pop('colors')
        user = self.context['request'].user if self.context['request'].user.is_authenticated else None
        
        # 색상이 부족하면 마지막 색상으로 채우기 또는 기본값 사용
        while len(colors) < 4:
            if colors:
                colors.append(colors[-1])  # 마지막 색상으로 채우기
            else:
                colors.append('#FFFFFF')   # 기본값 (흰색)
        
        # 색상이 너무 많으면 처음 4개만 사용
        colors = colors[:4]
        
        palette = Palette.objects.create(
            user=user,
            color1=colors[0],
            color2=colors[1],
            color3=colors[2],
            color4=colors[3],
        )

        return palette

