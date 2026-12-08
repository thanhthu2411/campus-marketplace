const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name: string): string {
  if (name.trim() === '') {
    return 'Full name is required.';
  }
  if (name.trim().length > 50) {
    return 'Full name must be 50 characters or fewer.';
  }
  return '';
}

export function validateEmail(email: string): string {
  if (email.trim() === '') {
    return 'Email is required.';
  }
  if (!emailPattern.test(email.trim())) {
    return 'Enter a valid email address.';
  }
  return '';
}

export function validatePassword(password: string, isSignup: boolean): string {
  if (password === '') {
    return 'Password is required.';
  }
  if (isSignup && password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  return '';
}
