from django.core.management.base import BaseCommand
from django.db import connection
from generator.models import GeneratedImage


class Command(BaseCommand):
    help = '기존 데이터에서 c_values 필드 관련 문제를 해결합니다.'

    def handle(self, *args, **options):
        cursor = connection.cursor()
        
        try:
            # 1. c_values 칼럼이 존재하는지 확인
            cursor.execute("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name='generator_generatedimage' 
                AND column_name='c_values';
            """)
            
            if cursor.fetchone():
                self.stdout.write(self.style.WARNING('c_values 칼럼이 존재합니다. 제거합니다.'))
                cursor.execute("ALTER TABLE generator_generatedimage DROP COLUMN c_values;")
                self.stdout.write(self.style.SUCCESS('c_values 칼럼을 제거했습니다.'))
            else:
                self.stdout.write(self.style.SUCCESS('c_values 칼럼이 이미 제거되어 있습니다.'))
            
            # 2. 기존 데이터에 NULL 값이 있다면 기본값으로 설정
            cursor.execute("""
                UPDATE generator_generatedimage 
                SET c0 = COALESCE(c0, 0.0), 
                    c1 = COALESCE(c1, 0.0), 
                    c6 = COALESCE(c6, 0.0)
                WHERE c0 IS NULL OR c1 IS NULL OR c6 IS NULL;
            """)
            
            affected_rows = cursor.rowcount
            if affected_rows > 0:
                self.stdout.write(
                    self.style.SUCCESS(f'{affected_rows}개 데이터의 NULL 값을 기본값으로 설정했습니다.')
                )
            else:
                self.stdout.write(self.style.SUCCESS('모든 데이터가 이미 올바른 값을 가지고 있습니다.'))
                
            # 3. 현재 테이블 구조 확인
            cursor.execute("""
                SELECT column_name, data_type, is_nullable 
                FROM information_schema.columns 
                WHERE table_name='generator_generatedimage' 
                ORDER BY ordinal_position;
            """)
            
            columns = cursor.fetchall()
            self.stdout.write(self.style.SUCCESS('\n현재 테이블 구조:'))
            for col in columns:
                self.stdout.write(f'  {col[0]} ({col[1]}) - NULL 허용: {col[2]}')
                
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'오류 발생: {e}'))
        
        connection.commit()
        self.stdout.write(self.style.SUCCESS('\n데이터 정리가 완료되었습니다!')) 