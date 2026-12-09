#!/bin/sh

# glycin's --dev would mount devpts, which SELinux denies in rootless containers.
for arg; do
  shift
  case "$arg" in
    --dev) set -- "$@" --dev-bind /dev ;;
    *) set -- "$@" "$arg" ;;
  esac
done

exec /usr/bin/bwrap "$@"
