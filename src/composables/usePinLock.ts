import { ref } from 'vue';

const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000; // 3 menit
const PIN_STORAGE_KEY = 'kindera_pin_code';
const LOCK_STATE_KEY = 'kindera_is_locked';

// Default locked state on page refresh or startup
const isLocked = ref(true);
let inactivityTimer: any = null;

export function usePinLock() {
  function getActivePin(): string {
    return localStorage.getItem(PIN_STORAGE_KEY) || '123456';
  }

  function resetInactivityTimer() {
    if (isLocked.value) return;

    if (inactivityTimer) {
      clearTimeout(inactivityTimer);
    }

    inactivityTimer = setTimeout(() => {
      lockNow();
    }, INACTIVITY_TIMEOUT_MS);
  }

  function handleUserActivity() {
    if (!isLocked.value) {
      resetInactivityTimer();
    }
  }

  function lockNow() {
    isLocked.value = true;
    localStorage.setItem(LOCK_STATE_KEY, 'true');
    if (inactivityTimer) {
      clearTimeout(inactivityTimer);
      inactivityTimer = null;
    }
  }

  function unlock(enteredPin: string): boolean {
    const validPin = getActivePin();
    if (enteredPin === validPin) {
      isLocked.value = false;
      localStorage.setItem(LOCK_STATE_KEY, 'false');
      resetInactivityTimer();
      return true;
    }
    return false;
  }

  function changePin(newPin: string): boolean {
    if (newPin.length >= 4) {
      localStorage.setItem(PIN_STORAGE_KEY, newPin);
      return true;
    }
    return false;
  }

  function initActivityListeners() {
    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('touchstart', handleUserActivity);
    window.addEventListener('scroll', handleUserActivity);
    
    // Check initial state
    const savedLock = localStorage.getItem(LOCK_STATE_KEY);
    if (savedLock === 'false') {
      isLocked.value = false;
      resetInactivityTimer();
    } else {
      isLocked.value = true;
    }
  }

  function destroyActivityListeners() {
    window.removeEventListener('mousemove', handleUserActivity);
    window.removeEventListener('keydown', handleUserActivity);
    window.removeEventListener('touchstart', handleUserActivity);
    window.removeEventListener('scroll', handleUserActivity);
    if (inactivityTimer) clearTimeout(inactivityTimer);
  }

  return {
    isLocked,
    getActivePin,
    lockNow,
    unlock,
    changePin,
    initActivityListeners,
    destroyActivityListeners,
    resetInactivityTimer
  };
}
