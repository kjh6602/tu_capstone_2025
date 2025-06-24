# Generated manually for web public params only

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('generator', '0003_remove_generatedimage_c_values_and_more'),
    ]

    operations = [
        # truncation 필드만 제거 (start_layer, end_layer, c_values는 0003에서 이미 제거됨)
        migrations.RemoveField(
            model_name='generatedimage',
            name='truncation',
        ),
        
        # 웹에 공개된 C 파라미터들만 추가
        migrations.AddField(
            model_name='generatedimage',
            name='c0',
            field=models.FloatField(default=0.0, help_text='Sleeve & Size'),
        ),
        migrations.AddField(
            model_name='generatedimage',
            name='c1',
            field=models.FloatField(default=0.0, help_text='Dress - Jacket'),
        ),
        migrations.AddField(
            model_name='generatedimage',
            name='c6',
            field=models.FloatField(default=0.0, help_text='Less Cleavage'),
        ),
    ] 