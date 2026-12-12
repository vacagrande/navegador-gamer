#!/bin/bash
# Abre el proyecto de la app de iPhone en Xcode (doble clic).
cd "$(dirname "$0")" || exit 1
open ios/NavegadorGamer.xcodeproj
