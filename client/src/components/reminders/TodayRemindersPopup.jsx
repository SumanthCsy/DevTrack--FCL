// Today's Reminder Popup
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Modal from '../common/Modal';
import reminderIllustration from '../../assets/images/Reminder.svg';
import reminderSound from '../../assets/audio/reminder.mp3';

// Local date key for reminder comparisons.
export function localDateKey(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// Today's pending reminder lookup and popup.
export function TodayRemindersPopup() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [reminders, setReminders] = useState([]);
  const [error, setError] = useState('');
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [soundError, setSoundError] = useState('');
  const [retry, setRetry] = useState(0);
  const checkedKey = useRef('');
  const activeRequest = useRef(null);
  const reminderAudio = useRef(null);

  // Today's pending reminder request for each user and date.
  useEffect(() => {
    if (loading || !user || ['/login', '/register'].includes(location.pathname)) return undefined;
    const today = new Date();
    const dayKey = localDateKey(today);
    const userKey = user._id || user.id || user.email;
    const requestKey = `${userKey}:${dayKey}`;
    if (checkedKey.current === requestKey || activeRequest.current?.key === requestKey)
      return undefined;

    const request = { key: requestKey };
    activeRequest.current = request;
    let active = true;
    setError('');

    api
      .get('/reminders')
      .then(({ data }) => {
        if (!Array.isArray(data.items))
          throw new Error('The server returned an invalid reminder list.');
        if (!active) return;
        const dueToday = data.items.filter(
          (reminder) =>
            reminder.status === 'Pending' &&
            localDateKey(new Date(reminder.reminderDate)) === dayKey,
        );
        checkedKey.current = requestKey;
        setReminders(dueToday);
      })
      .catch((err) => {
        if (active)
          setError(
            err.response?.data?.message || err.message || 'Could not check today’s reminders.',
          );
      })
      .finally(() => {
        if (activeRequest.current === request) activeRequest.current = null;
      });

    return () => {
      active = false;
      if (activeRequest.current === request) activeRequest.current = null;
    };
  }, [loading, location.pathname, retry, user]);

  // Reminder sound playback when today's items are available.
  useEffect(() => {
    if (!reminders.length) {
      setSoundBlocked(false);
      setSoundError('');
      return undefined;
    }

    const audio = new Audio(reminderSound);
    audio.volume = 0.65;
    reminderAudio.current = audio;
    let active = true;
    audio
      .play()
      .then(() => {
        if (active) setSoundBlocked(false);
      })
      .catch((playError) => {
        if (!active) return;
        if (playError.name === 'NotAllowedError') setSoundBlocked(true);
        else setSoundError('The reminder sound could not be played.');
      });

    return () => {
      active = false;
      audio.pause();
      audio.currentTime = 0;
      if (reminderAudio.current === audio) reminderAudio.current = null;
    };
  }, [reminders]);

  // User-triggered reminder sound playback.
  function playReminderSound() {
    const audio = reminderAudio.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio
      .play()
      .then(() => {
        setSoundBlocked(false);
        setSoundError('');
      })
      .catch(() =>
        setSoundError('The reminder sound could not be played. Check your browser audio settings.'),
      );
  }

  // Popup dismissal and reminders page navigation.
  function openReminders() {
    setReminders([]);
    navigate('/reminders');
  }

  return (
    <>
      {/* Today's Reminder Summary and Navigation */}
      <Modal
        open={reminders.length > 0}
        title="Today’s reminders"
        onClose={() => setReminders([])}
        className="today-reminders-modal"
        footer={
          <>
            {soundBlocked && (
              <button className="ghost" type="button" onClick={playReminderSound}>
                Play reminder sound
              </button>
            )}
            <button className="primary" type="button" onClick={openReminders}>
              View reminders <ArrowRight size={17} />
            </button>
          </>
        }
      >
        <div className="today-reminders-content">
          <img className="today-reminder-illustration" src={reminderIllustration} alt="" />
          <p className="today-reminders-intro">These pending reminders are due today.</p>
          {soundError && (
            <p className="today-reminder-sound-error" role="alert">
              {soundError}
            </p>
          )}
          {/* Today's Reminder Cards with Time and Application */}
          <div className="today-reminder-list">
            {reminders.map((reminder) => (
              <article className="today-reminder-item" key={reminder._id}>
                <div>
                  <h3>{reminder.title}</h3>
                  {reminder.description && <p>{reminder.description}</p>}
                  {reminder.applicationId && (
                    <small>
                      {[reminder.applicationId.company, reminder.applicationId.jobTitle]
                        .filter(Boolean)
                        .join(' · ')}
                    </small>
                  )}
                </div>
                <time dateTime={reminder.reminderDate}>
                  {new Date(reminder.reminderDate).toLocaleTimeString([], {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </time>
              </article>
            ))}
          </div>
        </div>
      </Modal>
      {/* Reminder Loading Error and Retry */}
      {error && (
        <div className="today-reminders-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setRetry((count) => count + 1)}>
            Retry
          </button>
        </div>
      )}
    </>
  );
}
