using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace ElMoallemTycoon3D
{
    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        [Header("Scene Lighting (9AM -> 11PM)")]
        public Light sunLight;
        public float gameSpeed = 1f;
        public bool isPlaying;

        [Header("Runtime State")]
        public GameSaveData data = new GameSaveData();
        public float boostRemainingSec;
        public float boostCooldownSec;
        public float matchNightRemainingSec;
        public int vipServedCount;
        public int vipTargetCount;
        public float vipRemainingSec;

        public event Action OnStateChanged;
        public event Action<string> OnToast;

        private string SavePath => Path.Combine(Application.persistentDataPath, "el_moallem_save.json");
        public bool HasSavedGame => File.Exists(SavePath);
        public BranchSaveData ActiveBranch => data.branches.Count > 0 ? data.branches[0] : null;

        private float _saveTimer;
        private string _pendingConfirmKey;
        private float _pendingConfirmTime;

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            Application.targetFrameRate = 60;
        }

        public void StartNewFulCartGame(string brandName)
        {
            data = new GameSaveData
            {
                brandName = string.IsNullOrWhiteSpace(brandName) ? "أكيلة وقهوة المعلم" : brandName.Trim(),
                cash = 1500,
                reputation = 4.2f,
                level = 1,
                xp = 0,
                xpToNext = 120,
                day = 1,
                month = 1,
                hour = 9f,
                season = SeasonType.Summer,
            };

            data.branches.Add(new BranchSaveData
            {
                branchId = "mansheya_cart",
                branchName = "عربية الفول — المنشية",
                stage = 0,
                floors = 1,
                monthlyRent = 0,
                gasLevel = 100f
            });

            data.menu.Add(new MenuItemData { id = "ful", arabicName = "فول وطعمية", unlocked = true, price = 25, unitCost = 10 });
            data.menu.Add(new MenuItemData { id = "kebda", arabicName = "كبدة وسجق", unlocked = false, unlockCost = 2800, price = 55, unitCost = 24 });
            data.menu.Add(new MenuItemData { id = "coffee", arabicName = "قهوة وإسبريسو", unlocked = false, unlockCost = 2200, price = 40, unitCost = 12 });
            data.menu.Add(new MenuItemData { id = "latte", arabicName = "آيس لاتيه", unlocked = false, unlockCost = 3600, price = 65, unitCost = 18 });
            data.menu.Add(new MenuItemData { id = "bakery", arabicName = "فرن معجنات", unlocked = false, unlockCost = 4500, price = 50, unitCost = 16 });
            data.menu.Add(new MenuItemData { id = "sweets", arabicName = "فاترينة حلويات", unlocked = false, unlockCost = 5500, price = 75, unitCost = 24 });

            isPlaying = true;
            SaveGame();
            AmSaberAudioManager.Instance?.TriggerAlert(AmSaberAlert.Welcome, true);
            OnStateChanged?.Invoke();
        }

        public bool ContinueSavedGame()
        {
            if (!HasSavedGame) return false;
            try
            {
                string json = File.ReadAllText(SavePath);
                data = JsonUtility.FromJson<GameSaveData>(json);
                isPlaying = true;
                OnStateChanged?.Invoke();
                return true;
            }
            catch
            {
                return false;
            }
        }

        public void SaveGame()
        {
            try
            {
                File.WriteAllText(SavePath, JsonUtility.ToJson(data, true));
            }
            catch { }
        }

        private void Update()
        {
            if (!isPlaying || gameSpeed <= 0f) return;

            float dt = Time.deltaTime * gameSpeed;
            data.hour += dt * 0.085f;
            if (data.hour >= 23f)
            {
                AdvanceToNextDay();
            }

            UpdateDayNightLighting();

            if (boostRemainingSec > 0f) boostRemainingSec = Mathf.Max(0f, boostRemainingSec - Time.deltaTime);
            if (boostCooldownSec > 0f) boostCooldownSec = Mathf.Max(0f, boostCooldownSec - Time.deltaTime);
            if (matchNightRemainingSec > 0f) matchNightRemainingSec = Mathf.Max(0f, matchNightRemainingSec - Time.deltaTime);
            if (vipRemainingSec > 0f) vipRemainingSec = Mathf.Max(0f, vipRemainingSec - Time.deltaTime);

            _saveTimer += Time.deltaTime;
            if (_saveTimer >= 6f)
            {
                _saveTimer = 0f;
                SaveGame();
            }
        }

        private void UpdateDayNightLighting()
        {
            if (sunLight == null) return;
            if (data.hour < 16.5f)
            {
                sunLight.color = new Color(1f, 0.96f, 0.89f);
                sunLight.intensity = 1.45f;
            }
            else if (data.hour < 19f)
            {
                float t = (data.hour - 16.5f) / 2.5f;
                sunLight.color = Color.Lerp(new Color(1f, 0.96f, 0.89f), new Color(1f, 0.55f, 0.25f), t);
                sunLight.intensity = Mathf.Lerp(1.45f, 0.7f, t);
            }
            else
            {
                sunLight.color = new Color(0.25f, 0.35f, 0.65f);
                sunLight.intensity = 0.35f;
            }
        }

        public bool TrySpend(string purchaseKey, int cost)
        {
            if (data.cash < cost)
            {
                OnToast?.Invoke("السيولة في الخزنة لا تكفي!");
                return false;
            }
            if (data.budgetGuardLimit > 0 && data.cash - cost < data.budgetGuardLimit)
            {
                OnToast?.Invoke($"حارس الميزانية منع الصرف تحت {data.budgetGuardLimit:N0} ج.م!");
                return false;
            }
            // 2-tap confirmation for purchases >= 4,000 EGP
            if (cost >= 4000)
            {
                if (_pendingConfirmKey != purchaseKey || Time.time - _pendingConfirmTime > 3.5f)
                {
                    _pendingConfirmKey = purchaseKey;
                    _pendingConfirmTime = Time.time;
                    OnToast?.Invoke($"اضغط مرة أخرى لتأكيد الدفع ({cost:N0} ج.م)");
                    return false;
                }
                _pendingConfirmKey = null;
            }

            data.cash -= cost;
            SaveGame();
            OnStateChanged?.Invoke();
            return true;
        }

        public void CompleteCustomerOrder(int price, int tip, bool isShukuk)
        {
            if (isShukuk) data.shukukTab += price;
            else data.cash += price;
            data.cash += tip;
            data.totalOrdersServed++;
            AddXp(14);

            if (ActiveBranch != null)
            {
                ActiveBranch.gasLevel = Mathf.Max(0f, ActiveBranch.gasLevel - 1.25f);
                if (ActiveBranch.gasLevel <= 18f)
                {
                    AmSaberAudioManager.Instance?.TriggerAlert(AmSaberAlert.LowGas);
                }
            }

            if (vipRemainingSec > 0f)
            {
                vipServedCount++;
                if (vipServedCount >= vipTargetCount)
                {
                    data.cash += 5000;
                    AddXp(90);
                    vipRemainingSec = 0f;
                    OnToast?.Invoke("مبروك! نجحت في تحدي الـ VIP (+5,000 ج و +90 XP)");
                }
            }

            OnStateChanged?.Invoke();
        }

        public void AddXp(int amount)
        {
            data.xp += amount;
            while (data.xp >= data.xpToNext)
            {
                data.xp -= data.xpToNext;
                data.level++;
                data.xpToNext = Mathf.RoundToInt(data.xpToNext * 1.45f);
                AmSaberAudioManager.Instance?.TriggerAlert(AmSaberAlert.LevelUpgrade);
            }
        }

        public void ActivateBoost()
        {
            if (boostRemainingSec > 0f || boostCooldownSec > 0f) return;
            boostRemainingSec = 15f;
            boostCooldownSec = 45f;
            OnToast?.Invoke("شد حيلك! مضاعفة السرعة لمدة 15 ثانية!");
            OnStateChanged?.Invoke();
        }

        public void ReplaceGasCylinder()
        {
            if (ActiveBranch == null) return;
            if (!TrySpend("gas", 250)) return;
            ActiveBranch.gasLevel = 100f;
            OnToast?.Invoke("تم تغيير أنبوبة الغاز (100%) بـ 250 ج.م!");
        }

        public void AdvanceToNextDay()
        {
            data.day++;
            data.hour = 9f;
            if (data.day > 30)
            {
                data.day = 1;
                data.month++;
                int totalRent = 0;
                foreach (var b in data.branches)
                    if (!b.ownedFreehold) totalRent += b.monthlyRent;
                data.cash -= totalRent;
                data.season = (SeasonType)(((int)data.season + 1) % 4);
            }
            SaveGame();
            OnStateChanged?.Invoke();
        }
    }
}
