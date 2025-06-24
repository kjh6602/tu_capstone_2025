# Generated manually to remove c_values field and fix data issues

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('generator', '0006_alter_generatedimage_content_and_more'),
    ]

    operations = [
        # c_values 필드가 있다면 제거
        migrations.RunSQL(
            "ALTER TABLE generator_generatedimage DROP COLUMN IF EXISTS c_values;",
            reverse_sql="-- No reverse operation needed"
        ),
        
        # 기존 데이터에서 새로운 필드들에 기본값 설정
        migrations.RunSQL(
            """
            UPDATE generator_generatedimage 
            SET c0 = COALESCE(c0, 0.0), 
                c1 = COALESCE(c1, 0.0), 
                c6 = COALESCE(c6, 0.0)
            WHERE c0 IS NULL OR c1 IS NULL OR c6 IS NULL;
            """,
            reverse_sql="-- No reverse operation needed"
        ),
    ] 