#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace ElMoallemTycoon3D.EditorTools
{
    public static class AlexandriaSceneBuilderEditor
    {
        [MenuItem("El-Moallem 3D/Build Complete Alexandria Scene")]
        public static void BuildCompleteScene()
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // 1. High 3/4 Sunlit Mobile Tycoon Camera
            var camGo = new GameObject("Main Camera");
            camGo.tag = "MainCamera";
            var cam = camGo.AddComponent<Camera>();
            cam.fieldOfView = 46f;
            cam.backgroundColor = new Color(0.22f, 0.74f, 0.97f);
            camGo.transform.position = new Vector3(0f, 10.6f, -9.6f);
            camGo.transform.LookAt(new Vector3(0f, 0.45f, -0.8f));
            camGo.AddComponent<AudioListener>();

            // 2. Warm Golden Afternoon Sunlight
            var sunGo = new GameObject("Alexandria Sun");
            var sun = sunGo.AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.color = new Color(1f, 0.96f, 0.89f);
            sun.intensity = 1.6f;
            sun.shadows = LightShadows.Soft;
            sunGo.transform.rotation = Quaternion.Euler(48f, -35f, 0f);

            // 3. Core Managers
            var gmGo = new GameObject("GameManager");
            var gm = gmGo.AddComponent<GameManager>();
            gm.sunLight = sun;
            gmGo.AddComponent<AmSaberAudioManager>();
            var traffic = gmGo.AddComponent<AlexandriaTrafficManager>();

            // 4. Plaza Sidewalk, Grass Strip & Asphalt Road
            CreateBox("Plaza_Sidewalk", new Vector3(0f, 0f, -4f), new Vector3(60f, 0.22f, 13.5f), new Color(0.84f, 0.82f, 0.79f));
            CreateBox("Foreground_Grass", new Vector3(0f, 0.02f, -9.8f), new Vector3(60f, 0.26f, 6.5f), new Color(0.30f, 0.49f, 0.08f));
            CreateBox("Alexandria_Asphalt", new Vector3(0f, -0.05f, 9.5f), new Vector3(60f, 0.1f, 14f), new Color(0.12f, 0.15f, 0.20f));

            // 5. Open-Top Stainless Egyptian Ful Cart + Copper Ful Pot
            var cartRoot = new GameObject("Egyptian_Ful_Cart");
            cartRoot.transform.position = new Vector3(0f, 0.11f, -1.8f);
            CreateBox("Cart_Body", new Vector3(0f, 0.82f, 0f), new Vector3(3.1f, 1.08f, 1.45f), new Color(0.88f, 0.90f, 0.93f), cartRoot.transform);
            var pot = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            pot.name = "Copper_Ful_Pot";
            pot.transform.SetParent(cartRoot.transform, false);
            pot.transform.localPosition = new Vector3(-0.9f, 1.62f, 0f);
            pot.transform.localScale = new Vector3(0.76f, 0.72f, 0.76f);
            SetColor(pot, new Color(0.85f, 0.47f, 0.05f), 0.9f, 0.82f);

            // 6. Two Warm Patio Umbrellas + Blue Ice Cooler + Two Park Benches
            CreateUmbrella("Umbrella_Left", new Vector3(-3.45f, 0.11f, -0.95f));
            CreateUmbrella("Umbrella_Right", new Vector3(3.45f, 0.11f, -0.95f));
            CreateBox("Ice_Cooler_Box", new Vector3(-2.65f, 0.35f, -2.9f), new Vector3(0.72f, 0.48f, 0.46f), new Color(0.11f, 0.31f, 0.85f));
            CreateBox("Park_Bench_Left", new Vector3(-3.4f, 0.42f, -6.15f), new Vector3(2.15f, 0.5f, 0.58f), new Color(0.71f, 0.41f, 0.17f));
            CreateBox("Park_Bench_Right", new Vector3(3.4f, 0.42f, -6.15f), new Vector3(2.15f, 0.5f, 0.58f), new Color(0.71f, 0.41f, 0.17f));

            // 7. Alexandria Yellow & Black Taxi on the Street
            var taxi = CreateBox("Alexandria_Taxi", new Vector3(-12f, 0.55f, 6.2f), new Vector3(3.4f, 0.9f, 1.55f), new Color(0.98f, 0.80f, 0.08f));
            traffic.vehicles.Add(new AlexandriaTrafficManager.MovingVehicle { root = taxi.transform, speed = 5.6f, direction = 1 });

            System.IO.Directory.CreateDirectory("Assets/Scenes");
            EditorSceneManager.SaveScene(scene, "Assets/Scenes/MainAlexandria.unity");
            Debug.Log("El-Moallem Tycoon 3D — Alexandria Unity Scene built & saved!");
        }

        private static GameObject CreateBox(string name, Vector3 pos, Vector3 scale, Color color, Transform parent = null)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            if (parent != null) go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.transform.localScale = scale;
            SetColor(go, color, 0.08f, 0.35f);
            return go;
        }

        private static void CreateUmbrella(string name, Vector3 pos)
        {
            var root = new GameObject(name);
            root.transform.position = pos;
            var pole = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            pole.transform.SetParent(root.transform, false);
            pole.transform.localPosition = new Vector3(0f, 1.4f, 0f);
            pole.transform.localScale = new Vector3(0.09f, 1.4f, 0.09f);
            var canopy = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            canopy.transform.SetParent(root.transform, false);
            canopy.transform.localPosition = new Vector3(0f, 2.75f, 0f);
            canopy.transform.localScale = new Vector3(3.3f, 0.14f, 3.3f);
            SetColor(canopy, new Color(0.90f, 0.71f, 0.40f), 0f, 0.2f);
        }

        private static void SetColor(GameObject go, Color c, float metallic, float smoothness)
        {
            var rend = go.GetComponent<Renderer>();
            if (rend == null) return;
            var shader = Shader.Find("Universal Render Pipeline/Lit") ?? Shader.Find("Standard");
            var mat = new Material(shader) { color = c };
            if (mat.HasProperty("_Metallic")) mat.SetFloat("_Metallic", metallic);
            if (mat.HasProperty("_Smoothness")) mat.SetFloat("_Smoothness", smoothness);
            rend.sharedMaterial = mat;
        }
    }
}
#endif
