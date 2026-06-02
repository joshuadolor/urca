Start the URCA feature pipeline. Follow the agent-pipeline rule in `.cursor/rules/agent-pipeline.mdc`.

If I didn't specify a feature in this message, ask me: "What feature do you want to build?" Once you have the feature name and a short description:

1. **Step 1** – Use the **roman-catholic-expert** agent to prepare the data and content spec for this feature (liturgy, prayers, scripture, doctrine, data model, copy). Share the spec with me.
2. **Step 2** – Use the **backend-dev** agent to implement the API using that spec (validation, security, unit tests). Then use the **backend-reviewer** agent to review. If the review fails, fix and re-review until it passes.
3. **Step 3** – Use the **frontend-dev** agent to implement the UI using the `template/` folder as the design system and the approved backend API. Then use the **frontend-reviewer** agent to review. If the review fails, fix and re-review until it passes.
4. **Step 4** – Use the **frontend-dev** agent to add e2e tests for the new feature.

Begin with Step 1. If the feature is already specified above, start by invoking the roman-catholic-expert agent for it now.
