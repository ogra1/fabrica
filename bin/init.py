#! /usr/bin/env python3

import os
import platform
import shutil
import sys
import warnings
from pylxd import Client
from pylxd.models import Image

client = Client()

warnings.filterwarnings("ignore")

# LXD >= 5.21 replaced the deprecated simplestreams server/protocol image
# source with image registries. Stock LXD ships a built-in "ubuntu-daily"
# registry (https://cloud-images.ubuntu.com/daily/); older releases still
# only understand the simplestreams source, so keep it as a fallback.
IMAGE_REGISTRY = "ubuntu-daily"
SIMPLESTREAMS_URL = "https://cloud-images.ubuntu.com/daily"


def convert(num):
    unit = 1000.0
    for x in ['', 'KB', 'MB', 'GB', 'TB']:
        if num < unit:
            return "%.0f%s" % (num, x)
        num /= unit


def get_driver():
    machine = platform.machine().lower()
    if machine.startswith(('arm', 'aarch64')):
        return "btrfs"
    return "zfs"


def create_storage():
    snap_data = os.environ['SNAP_DATA']
    free = (shutil.disk_usage(snap_data)[-1] / 10) * 6

    config = {"config": {"size": convert(free)},
              "driver": get_driver(), "name": "default"}

    try:
        client.storage_pools.get('default')
    except Exception:
        try:
            client.storage_pools.create(config)
        except Exception as ex:
            print(ex)
            sys.exit(1)


def init_image(name):
    try:
        if client.images.get_by_alias('fabrica-' + name):
            print('Image: ' + 'fabrica-' + name + ' already exists')
            return
    except Exception:
        print('Creating master image: ' + name)

    if client.has_api_extension('image_registries'):
        image = Image.create_from_registry(
            client, IMAGE_REGISTRY, name, image_type='container')
    else:
        # LXD < 5.21
        image = client.images.create_from_simplestreams(
            SIMPLESTREAMS_URL, name)
    image.add_alias('fabrica-' + name, '')


def main():
    create_storage()
    for img in ['resolute', 'noble', 'jammy', 'focal']:
        try:
            init_image(img)
        except Exception as ex:
            # A missing or unreachable daily image must not keep the other
            # master images (and the snap services) from coming up.
            print('Failed to create master image: %s (%s)' % (img, ex))


if __name__ == '__main__':
    main()
