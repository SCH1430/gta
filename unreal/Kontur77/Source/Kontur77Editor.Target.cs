using UnrealBuildTool;

public class Kontur77EditorTarget : TargetRules
{
    public Kontur77EditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V8;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
        ExtraModuleNames.Add("Kontur77");
    }
}
