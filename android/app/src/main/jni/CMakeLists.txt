cmake_minimum_required(VERSION 3.22.1)

# The project name defines the resulting shared library: libappmodules.so
# This library bootstraps DefaultTurboModuleManagerDelegate which registers
# all core C++ TurboModules including PlatformConstants.
project(appmodules)

set(WHISPER_SRC_DIR ${CMAKE_CURRENT_SOURCE_DIR}/../cpp)
set(WHISPER_DIR     ${WHISPER_SRC_DIR}/whisper.cpp)

# ── whisper.cpp sub-build settings ──────────────────────────────────────────
set(BUILD_SHARED_LIBS        OFF CACHE BOOL "" FORCE)
set(WHISPER_BUILD_TESTS      OFF CACHE BOOL "" FORCE)
set(WHISPER_BUILD_EXAMPLES   OFF CACHE BOOL "" FORCE)
set(WHISPER_BUILD_SERVER     OFF CACHE BOOL "" FORCE)
set(WHISPER_SDL2             OFF CACHE BOOL "" FORCE)
set(WHISPER_CURL             OFF CACHE BOOL "" FORCE)
set(GGML_OPENMP              OFF CACHE BOOL "" FORCE)
set(GGML_BLAS                OFF CACHE BOOL "" FORCE)
set(GGML_CUDA                OFF CACHE BOOL "" FORCE)
set(GGML_METAL               OFF CACHE BOOL "" FORCE)
set(GGML_VULKAN              OFF CACHE BOOL "" FORCE)
set(GGML_SYCL                OFF CACHE BOOL "" FORCE)

add_subdirectory(${WHISPER_DIR} ${CMAKE_CURRENT_BINARY_DIR}/whisper_build)

# ── JNI bridge for whisper (separate shared library) ────────────────────────
add_library(whisper-jni SHARED ${WHISPER_SRC_DIR}/whisper-jni.cpp)

target_include_directories(whisper-jni PRIVATE
    ${WHISPER_DIR}/include
    ${WHISPER_DIR}/ggml/include
)

set_target_properties(whisper-jni PROPERTIES CXX_STANDARD 17)

target_link_libraries(whisper-jni
    whisper
    android
    log
)

# ── React Native New Architecture setup ─────────────────────────────────────
# No .cpp files exist in this directory, so ReactNative-application.cmake falls
# back to default-app-setup/OnLoad.cpp which sets up DefaultTurboModuleManager-
# Delegate, DefaultComponentsRegistry, and links all autolinked native modules.
include(${REACT_ANDROID_DIR}/cmake-utils/ReactNative-application.cmake)
