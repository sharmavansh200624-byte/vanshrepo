def is_prime(n):
    """Return True if n is a prime number."""
    if n <= 1:
        return False
    if n <= 3:
        return True
    if n % 2 == 0 or n % 3 == 0:
        return False
    i = 5
    while i * i <= n:
        if n % i == 0 or n % (i + 2) == 0:
            return False
        i += 6
    return True


def primes_up_to(limit):
    """Generate all prime numbers from 2 up to the given limit."""
    return [n for n in range(2, limit + 1) if is_prime(n)]


if __name__ == "__main__":
    max_value = 100
    prime_list = primes_up_to(max_value)
    print(f"Primes up to {max_value}:")
    print(prime_list)
