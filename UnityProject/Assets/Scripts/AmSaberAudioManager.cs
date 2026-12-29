using System.Collections.Generic;
using UnityEngine;

namespace ElMoallemTycoon3D
{
    public enum AmSaberAlert { Welcome, LowGas, LowStock, StreetEvent, MatchOrVip, LevelUpgrade }

    /// <summary>
    /// «عم صابر» Smart Egyptian Voice Assistant with 48-second cooldown per alert type.
    /// </summary>
    public class AmSaberAudioManager : MonoBehaviour
    {
        public static AmSaberAudioManager Instance { get; private set; }

        public AudioSource voiceSource;
        public AudioSource sfxSource;
        public AudioSource ambienceSource;
        public AudioClip[] amSaberClips = new AudioClip[6];

        public bool voiceEnabled = true;
        public bool sfxEnabled = true;
        public bool ambienceEnabled = true;

        private readonly Dictionary<AmSaberAlert, float> _lastPlayedAt = new Dictionary<AmSaberAlert, float>();

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        public bool TriggerAlert(AmSaberAlert alert, bool force = false)
        {
            float now = Time.realtimeSinceStartup;
            if (!force && _lastPlayedAt.TryGetValue(alert, out float last) && now - last < 48f)
                return false;

            _lastPlayedAt[alert] = now;
            if (!voiceEnabled || voiceSource == null) return true;

            int idx = (int)alert;
            if (idx >= 0 && idx < amSaberClips.Length && amSaberClips[idx] != null)
            {
                voiceSource.Stop();
                voiceSource.PlayOneShot(amSaberClips[idx]);
            }
            return true;
        }
    }
}
