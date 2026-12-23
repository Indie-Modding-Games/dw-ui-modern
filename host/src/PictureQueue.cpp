#include "PictureQueue.hpp"

#include <algorithm>

namespace dw_ui_modern {

void PictureQueue::startFrame() {
  room_ = TexelsPerFrame;
  for (bool first = true; !waiting_.empty(); first = false) {
    const std::size_t texels = texels_(waiting_.front().reference);
    if (texels > room_ && !first) {
      return;
    }
    room_ -= std::min(room_, texels);
    load_(waiting_.front());
    waiting_.pop_front();
  }
}

void PictureQueue::want(Wanted picture) {
  const std::size_t texels = waiting_.empty() ? texels_(picture.reference) : 0;
  if (!waiting_.empty() || texels > room_) {
    waiting_.push_back(std::move(picture));
    return;
  }
  room_ -= texels;
  load_(picture);
}

} // namespace dw_ui_modern
