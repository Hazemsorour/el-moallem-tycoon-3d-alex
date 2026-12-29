using System;
using System.Collections.Generic;
using UnityEngine;

namespace ElMoallemTycoon3D
{
    public enum SeasonType { Summer, Ramadan, Winter, Exams }
    public enum CustomerArchetype { HurriedEmployee, UniStudent, AlexFamily, AnnoyingCustomer, FoodBlogger, AmAshraf }
    public enum StaffRole { Chef, Barista, CashierFood, CashierBarista, Waiter, Cleaner, Delivery }
    public enum ManagerType { None, Wael, Hany, Shokry }
    public enum SupplierType { AbuSaree, GoldenNile, HagBarakat }

    [Serializable]
    public class MenuItemData
    {
        public string id;
        public string arabicName;
        public bool unlocked;
        public int unlockCost;
        public int price;
        public int unitCost;
        public int level = 1;
        public int soldCount;
        public bool isTrending;
    }

    [Serializable]
    public class PropertyData
    {
        public string id;
        public string arabicName;
        public string sizeType;
        public int floors;
        public int monthlyRent;
        public int freeholdPrice;
        public string landlordName;
        public string landlordStyle;
        public float trafficMultiplier;
    }

    [Serializable]
    public class StaffMemberData
    {
        public string id;
        public string arabicName;
        public StaffRole role;
        public string rank = "مساعد";
        public int dailyWage;
        public int energy = 95;
        public int mood = 90;
        public bool nightShift;
        public bool onLeave;
        public int prepSkill = 1;
        public int speedSkill = 1;
        public int masterySkill = 1;
    }

    [Serializable]
    public class BranchSaveData
    {
        public string branchId;
        public string branchName;
        public int stage; // 0=عربية فول, 1=محل إسكندراني, 2=كافيه مودرن, 3=إمبراطورية المعلم
        public int floors = 1;
        public bool ownedFreehold;
        public int monthlyRent;
        public float gasLevel = 100f;
        public bool outdoorChairsHidden;
        public bool hasBelya;
        public bool hasFriesCart;
        public bool hasFalafelCart;
        public bool hasTeaStand;
        public bool hasPos2;
        public bool hasCameras;
        public bool hasMatchTv;
        public bool hasAccountant;
        public ManagerType manager = ManagerType.None;
        public List<StaffMemberData> staff = new List<StaffMemberData>();
    }

    [Serializable]
    public class GameSaveData
    {
        public string brandName = "أكيلة وقهوة المعلم";
        public int cash = 1500;
        public float reputation = 4.2f;
        public int level = 1;
        public int xp;
        public int xpToNext = 120;
        public int day = 1;
        public int month = 1;
        public float hour = 9f;
        public SeasonType season = SeasonType.Summer;
        public int budgetGuardLimit;
        public int shukukTab = 240;
        public int franchisesSold;
        public int totalOrdersServed;
        public List<BranchSaveData> branches = new List<BranchSaveData>();
        public List<MenuItemData> menu = new List<MenuItemData>();
    }
}
