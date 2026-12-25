// Applique les mêmes réglages GitHub à un dépôt : main protégée, fusion propre, alertes de sécurité.
// Usage : node scripts/regler-github.mjs <dépôt>     (il faut GitHub CLI, connecté avec « gh auth login »)
// Peut être relancé sans risque : les réglages existants sont remplacés par ceux d'ici.
import { execFileSync } from "node:child_process";

const nom = process.argv[2];
if (!/^[\w.-]+$/.test(nom ?? "")) {
  console.error("Usage : node scripts/regler-github.mjs <dépôt>");
  process.exit(1);
}
const depot = `repos/Eldia-Paradi/${nom}`;
const api = (methode, chemin, corps) => {
  const sortie = execFileSync("gh", ["api", "-X", methode, chemin, ...(corps ? ["--input", "-"] : [])],
    { input: corps && JSON.stringify(corps), encoding: "utf8", stdio: ["pipe", "pipe", "inherit"] });
  return sortie ? JSON.parse(sortie) : null;
};

api("PATCH", depot, {
  allow_squash_merge: true, allow_merge_commit: false, allow_rebase_merge: false,
  squash_merge_commit_title: "PR_TITLE", squash_merge_commit_message: "COMMIT_MESSAGES",
  delete_branch_on_merge: true,
  security_and_analysis: { secret_scanning: { status: "enabled" }, secret_scanning_push_protection: { status: "enabled" } },
});
api("PUT", `${depot}/vulnerability-alerts`);
api("PUT", `${depot}/automated-security-fixes`);
// Paradi doit pouvoir ouvrir la PR de mise à jour des sites depuis une action
api("PUT", `${depot}/actions/permissions/workflow`,
  { default_workflow_permissions: "read", can_approve_pull_request_reviews: nom === "paradi" });

const regle = {
  name: "main protégée", target: "branch", enforcement: "active",
  conditions: { ref_name: { include: ["~DEFAULT_BRANCH"], exclude: [] } },
  rules: [
    { type: "deletion" },
    { type: "non_fast_forward" },
    // 0 approbation : seul sur le projet, on ne peut pas approuver ses propres PR
    { type: "pull_request", parameters: {
      required_approving_review_count: 0, dismiss_stale_reviews_on_push: false, require_code_owner_review: false,
      require_last_push_approval: false, required_review_thread_resolution: false, allowed_merge_methods: ["squash"] } },
    { type: "required_status_checks", parameters: {
      strict_required_status_checks_policy: false, required_status_checks: [{ context: "tests" }] } },
  ],
};
const existante = api("GET", `${depot}/rulesets`).find((r) => r.name === regle.name);
if (existante) api("PUT", `${depot}/rulesets/${existante.id}`, regle);
else api("POST", `${depot}/rulesets`, regle);

if (!api("GET", `${depot}/labels?per_page=100`).some((l) => l.name === "review")) {
  api("POST", `${depot}/labels`, { name: "review", color: "4cc38a", description: "Demande une nouvelle review à Claude" });
}
console.log(`${nom} est réglé.`);
