using UnityEngine;

namespace ElMoallemTycoon3D
{
    public enum CustomerPhase { WalkingToCart, Ordering, TakingOrder, Paying, WalkingAway }

    /// <summary>
    /// Controls realistic customer movement: walks up to the Egyptian Ful Cart,
    /// STAYS standing while the order is prepared, takes sandwich, pays cash, then walks away!
    /// </summary>
    public class CustomerAI : MonoBehaviour
    {
        public CustomerArchetype archetype = CustomerArchetype.AlexFamily;
        public CustomerPhase phase = CustomerPhase.WalkingToCart;
        public Vector3 counterTarget;
        public Vector3 exitTarget;
        public float walkSpeed = 1.65f;
        public float prepDuration = 4.5f;
        public int orderPrice = 25;
        public GameObject sandwichInHand;
        public GameObject cashInHand;

        private float _phaseTimer;

        private void Update()
        {
            float speedMult = (GameManager.Instance != null && GameManager.Instance.boostRemainingSec > 0f) ? 2f : 1f;
            float dt = Time.deltaTime * speedMult;

            switch (phase)
            {
                case CustomerPhase.WalkingToCart:
                    MoveTowards(counterTarget, walkSpeed * dt);
                    if (Vector3.Distance(transform.position, counterTarget) < 0.08f)
                    {
                        transform.rotation = Quaternion.LookRotation(Vector3.back);
                        phase = CustomerPhase.Ordering;
                        _phaseTimer = 0f;
                    }
                    break;

                case CustomerPhase.Ordering:
                    _phaseTimer += dt;
                    if (_phaseTimer >= prepDuration * 0.55f)
                    {
                        phase = CustomerPhase.TakingOrder;
                        if (sandwichInHand != null) sandwichInHand.SetActive(true);
                    }
                    break;

                case CustomerPhase.TakingOrder:
                    _phaseTimer += dt;
                    if (_phaseTimer >= prepDuration * 0.85f)
                    {
                        phase = CustomerPhase.Paying;
                        if (cashInHand != null) cashInHand.SetActive(true);
                    }
                    break;

                case CustomerPhase.Paying:
                    _phaseTimer += dt;
                    if (_phaseTimer >= prepDuration)
                    {
                        if (cashInHand != null) cashInHand.SetActive(false);
                        GameManager.Instance?.CompleteCustomerOrder(
                            orderPrice,
                            archetype == CustomerArchetype.AlexFamily ? 8 : 3,
                            archetype == CustomerArchetype.AmAshraf
                        );
                        phase = CustomerPhase.WalkingAway;
                    }
                    break;

                case CustomerPhase.WalkingAway:
                    MoveTowards(exitTarget, walkSpeed * dt);
                    if (Vector3.Distance(transform.position, exitTarget) < 0.25f)
                    {
                        Destroy(gameObject);
                    }
                    break;
            }
        }

        private void MoveTowards(Vector3 target, float step)
        {
            Vector3 dir = target - transform.position;
            dir.y = 0f;
            if (dir.sqrMagnitude > 0.001f)
            {
                transform.rotation = Quaternion.Slerp(
                    transform.rotation,
                    Quaternion.LookRotation(dir.normalized),
                    Time.deltaTime * 8f
                );
            }
            transform.position = Vector3.MoveTowards(transform.position, target, step);
        }
    }
}
