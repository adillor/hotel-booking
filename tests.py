from models import Room

# Қалыпты жағдай: бос бөлме «брондалған» күйге өтеді
room = Room("101", 15000)
assert room.book() is True and room.status == "брондалған"

# Шеткі жағдай: брондалған бөлмені қайта брондау мүмкін емес
booked = Room("102", 20000, "брондалған")
assert booked.book() is False and booked.status == "брондалған"

print("Барлық тексерулер өтті: 2 assert")
