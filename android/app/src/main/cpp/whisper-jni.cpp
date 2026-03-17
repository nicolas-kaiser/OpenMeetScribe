#include <jni.h>
#include <android/log.h>
#include <string>
#include <vector>
#include "whisper.h"

#define TAG "WhisperJNI"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO,  TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, TAG, __VA_ARGS__)

static struct whisper_context *g_context = nullptr;

// ── helper: escape a C string for embedding in JSON ─────────────────────────
static std::string json_escape(const char *text) {
    std::string out;
    for (const char *p = text; *p; ++p) {
        switch (*p) {
            case '"':  out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n";  break;
            case '\r': out += "\\r";  break;
            case '\t': out += "\\t";  break;
            default:
                // keep valid UTF-8; strip control chars below 0x20
                if ((unsigned char)*p >= 0x20) out += *p;
                break;
        }
    }
    return out;
}

extern "C" {

// ── loadModel ────────────────────────────────────────────────────────────────
JNIEXPORT jboolean JNICALL
Java_com_openmeetscribeapp_whisper_WhisperLib_loadModel(
        JNIEnv *env, jobject /* this */, jstring modelPath) {

    if (g_context != nullptr) {
        whisper_free(g_context);
        g_context = nullptr;
    }

    const char *path = env->GetStringUTFChars(modelPath, nullptr);
    LOGI("Loading model from: %s", path);

    struct whisper_context_params cparams = whisper_context_default_params();
    cparams.use_gpu = false;   // CPU-only on Android
    g_context = whisper_init_from_file_with_params(path, cparams);

    env->ReleaseStringUTFChars(modelPath, path);

    if (g_context == nullptr) {
        LOGE("Failed to load model");
        return JNI_FALSE;
    }

    LOGI("Model loaded successfully");
    return JNI_TRUE;
}

// ── isModelLoaded ─────────────────────────────────────────────────────────────
JNIEXPORT jboolean JNICALL
Java_com_openmeetscribeapp_whisper_WhisperLib_isModelLoaded(
        JNIEnv * /*env*/, jobject /* this */) {
    return g_context != nullptr ? JNI_TRUE : JNI_FALSE;
}

// ── transcribe ────────────────────────────────────────────────────────────────
JNIEXPORT jstring JNICALL
Java_com_openmeetscribeapp_whisper_WhisperLib_transcribe(
        JNIEnv *env, jobject /* this */,
        jfloatArray audioData, jstring language) {

    if (g_context == nullptr) {
        return env->NewStringUTF("{\"error\":\"Model not loaded\"}");
    }

    const char *lang = env->GetStringUTFChars(language, nullptr);

    jfloat  *audio       = env->GetFloatArrayElements(audioData, nullptr);
    jsize    audioLength = env->GetArrayLength(audioData);

    struct whisper_full_params params = whisper_full_default_params(WHISPER_SAMPLING_GREEDY);
    params.print_progress   = false;
    params.print_timestamps = true;
    params.translate        = false;
    params.no_timestamps    = false;
    params.language         = lang;
    params.n_threads        = 4;

    LOGI("Starting transcription: %d samples, lang=%s", audioLength, lang);

    int ret = whisper_full(g_context, params, audio, audioLength);

    env->ReleaseFloatArrayElements(audioData, audio, 0);
    env->ReleaseStringUTFChars(language, lang);

    if (ret != 0) {
        LOGE("Transcription failed with code %d", ret);
        return env->NewStringUTF("{\"error\":\"Transcription failed\"}");
    }

    // Build JSON ──────────────────────────────────────────────────────────────
    std::string json = "{\"segments\":[";
    int n_segments = whisper_full_n_segments(g_context);

    for (int i = 0; i < n_segments; ++i) {
        if (i > 0) json += ",";

        const char *text = whisper_full_get_segment_text(g_context, i);
        // centiseconds → seconds
        double t0 = whisper_full_get_segment_t0(g_context, i) * 0.01;
        double t1 = whisper_full_get_segment_t1(g_context, i) * 0.01;

        json += "{";
        json += "\"start\":" + std::to_string(t0) + ",";
        json += "\"end\":"   + std::to_string(t1) + ",";
        json += "\"text\":\"" + json_escape(text) + "\"";
        json += "}";
    }

    const char *detected_lang = whisper_lang_str(whisper_full_lang_id(g_context));
    json += "],\"language\":\"";
    json += (detected_lang != nullptr ? detected_lang : "");
    json += "\"}";

    LOGI("Transcription complete: %d segments", n_segments);
    return env->NewStringUTF(json.c_str());
}

// ── releaseModel ─────────────────────────────────────────────────────────────
JNIEXPORT void JNICALL
Java_com_openmeetscribeapp_whisper_WhisperLib_releaseModel(
        JNIEnv * /*env*/, jobject /* this */) {
    if (g_context != nullptr) {
        whisper_free(g_context);
        g_context = nullptr;
        LOGI("Model released");
    }
}

} // extern "C"
