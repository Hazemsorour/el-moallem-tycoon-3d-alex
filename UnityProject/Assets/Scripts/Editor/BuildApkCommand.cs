#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

namespace ElMoallemTycoon3D.EditorTools
{
    public static class BuildApkCommand
    {
        public static void BuildAndroidApk()
        {
            AlexandriaSceneBuilderEditor.BuildCompleteScene();

            PlayerSettings.companyName = "ElMoallemGames";
            PlayerSettings.productName = "El-Moallem Tycoon 3D Alexandria";
            PlayerSettings.SetApplicationIdentifier(BuildTargetGroup.Android, "com.elmoallem.tycoon3d.alex.unity");
            PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel24;

            var options = new BuildPlayerOptions
            {
                scenes = new[] { "Assets/Scenes/MainAlexandria.unity" },
                locationPathName = "Builds/El-Moallem-Tycoon-3D-Unity.apk",
                target = BuildTarget.Android,
                options = BuildOptions.None
            };

            var report = BuildPipeline.BuildPlayer(options);
            Debug.Log($"Unity Android APK Build Result: {report.summary.result} -> {options.locationPathName}");
        }
    }
}
#endif
