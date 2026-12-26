class Room:
    """Қонақ үй бөлмесі: нөмірі, тәуліктік бағасы және күйі."""

    def __init__(self, number, price, status="бос"):
        self._number = number
        self._price = price
        self._status = status

    @property
    def number(self):
        return self._number

    @property
    def price(self):
        return self._price

    @property
    def status(self):
        return self._status

    def __str__(self):
        return f"Room({self._number}, {self._price} ₸, {self._status})"
