FROM pytorch/pytorch:2.10.0-cuda12.8-cudnn9-runtime@sha256:b85566342b86d13a67712e9315d40cdc2dad7f8d86df1aff3831f80835edbcca

RUN apt-get update \
    && apt-get install --no-install-recommends -y ffmpeg python3-venv \
    && rm -rf /var/lib/apt/lists/* \
    && python -m venv --system-site-packages /opt/tokencraft-venv
ENV PATH="/opt/tokencraft-venv/bin:$PATH"
WORKDIR /app
COPY plugins/providers/compute/diffusers/requirements.txt .
RUN python -m pip install --no-cache-dir -r requirements.txt

COPY plugins/tools/media/ media/
COPY plugins/providers/compute/diffusers/*.py .
COPY plugins/providers/compute/z-image-turbo/*.json profiles/z-image-turbo/
COPY plugins/providers/compute/wan2-1-t2v/*.json profiles/wan2-1-t2v/
ENV PYTHONPATH=/app/media PYTHONDONTWRITEBYTECODE=1 HF_HOME=/cache
EXPOSE 8080
ENTRYPOINT ["python", "connector.py", "--host", "0.0.0.0", "--state", "/state"]
