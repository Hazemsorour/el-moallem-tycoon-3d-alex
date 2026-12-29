using System.Collections.Generic;
using UnityEngine;

namespace ElMoallemTycoon3D
{
    /// <summary>
    /// Animates Alexandria street traffic: Yellow/Black Taxis, Public Buses,
    /// Microbuses, Sedans/SUVs, and Horse-Drawn Street Vendor Carts.
    /// </summary>
    public class AlexandriaTrafficManager : MonoBehaviour
    {
        [System.Serializable]
        public class MovingVehicle
        {
            public Transform root;
            public float speed = 5.5f;
            public int direction = 1; // +1 right, -1 left
            public float wrapLimit = 38f;
        }

        public List<MovingVehicle> vehicles = new List<MovingVehicle>();

        private void Update()
        {
            float mult = (GameManager.Instance != null && GameManager.Instance.boostRemainingSec > 0f) ? 1.5f : 1f;
            float dt = Time.deltaTime * mult;

            foreach (var v in vehicles)
            {
                if (v.root == null) continue;
                Vector3 pos = v.root.position;
                pos.x += v.direction * v.speed * dt;
                if (v.direction > 0 && pos.x > v.wrapLimit) pos.x = -v.wrapLimit;
                if (v.direction < 0 && pos.x < -v.wrapLimit) pos.x = v.wrapLimit;
                v.root.position = pos;
            }
        }
    }
}
